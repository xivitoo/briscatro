import React from 'react';
import { RANK_SHORT } from '../data/catalog';
import type { CardMaterial, CardSeal, Rank, Suit } from '../types';

export const SUIT_COLORS: Record<
  Suit,
  { primary: string; secondary: string; lightBg: string; labelClass: string }
> = {
  oros: {
    primary: '#D97706',
    secondary: '#F59E0B',
    lightBg: '#FEF3C7',
    labelClass: 'text-amber-700 dark:text-amber-400',
  },
  copas: {
    primary: '#DC2626',
    secondary: '#991B1B',
    lightBg: '#FEE2E2',
    labelClass: 'text-red-700 dark:text-red-400',
  },
  espadas: {
    primary: '#2563EB',
    secondary: '#1E40AF',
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

export const SuitGlyph: React.FC<{ suit: Suit; className?: string }> = ({
  suit,
  className = 'w-5 h-5',
}) => {
  switch (suit) {
    case 'oros':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <circle cx="16" cy="16" r="13" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <circle cx="16" cy="16" r="8.5" fill="#FDE68A" stroke="#B45309" strokeWidth="1.2" />
          <path
            d="M16 5 L18 11 L24 9 L20 14 L27 16 L20 18 L24 23 L18 21 L16 27 L14 21 L8 23 L12 18 L5 16 L12 14 L8 9 L14 11 Z"
            fill="#B45309"
          />
          <circle cx="16" cy="16" r="3.5" fill="#F59E0B" />
        </svg>
      );
    case 'copas':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M7 6 H25 L23 14 C22.5 18 19.5 20.5 17.5 21 V25 H22 V28 H10 V25 H14.5 V21 C12.5 20.5 9.5 18 9 14 Z"
            fill="#DC2626"
            stroke="#7F1D1D"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <ellipse cx="16" cy="6.5" rx="9" ry="2.2" fill="#FCA5A5" stroke="#7F1D1D" strokeWidth="1.4" />
          <path d="M12 11 H20" stroke="#FECACA" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'espadas':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M16 3 L19.5 8.5 L18.5 21 H13.5 L12.5 8.5 Z"
            fill="#3B82F6"
            stroke="#1E3A8A"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <line x1="16" y1="6" x2="16" y2="20" stroke="#DBEAFE" strokeWidth="1.2" />
          <path
            d="M9 21 H23 C23 22.8 21.5 23.5 19.5 23.5 H12.5 C10.5 23.5 9 22.8 9 21 Z"
            fill="#F59E0B"
            stroke="#78350F"
            strokeWidth="1.3"
          />
          <rect x="14.5" y="23.5" width="3" height="4.5" rx="1" fill="#1E3A8A" />
          <circle cx="16" cy="28.8" r="2" fill="#F59E0B" stroke="#78350F" strokeWidth="1.1" />
        </svg>
      );
    case 'bastos':
      return (
        <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
          <path
            d="M12 28 L13.5 11 C13.5 6.5 15 4 16.5 4 C18.5 4 19.5 6.5 19.5 11 L20.5 28 Z"
            fill="#15803D"
            stroke="#14532D"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M13 13 L10 11 M19.5 16 L22.5 14 M13 20 L10.5 18.5" stroke="#14532D" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="16.2" cy="27.5" rx="4.5" ry="1.8" fill="#22C55E" stroke="#14532D" strokeWidth="1.3" />
          <circle cx="16" cy="9" r="1.5" fill="#86EFAC" />
        </svg>
      );
  }
};

export const CardBackArt: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg viewBox="0 0 100 140" className={className} aria-hidden="true">
    <rect x="2" y="2" width="96" height="136" rx="8" fill="#111111" stroke="#D4D4D8" strokeWidth="2" />
    <rect x="8" y="8" width="84" height="124" rx="5" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeOpacity="0.85" />
    <path
      d="M8 18 L18 8 M82 8 L92 18 M8 122 L18 132 M82 132 L92 122"
      stroke="#FFFFFF"
      strokeWidth="1.4"
      strokeOpacity="0.7"
    />
    {/* Central XivIoT Sun Emblem */}
    <circle cx="50" cy="70" r="26" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.9" />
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
  const crown = rank === 12;
  const horse = rank === 11;

  return (
    <g>
      {/* Background medallion */}
      <rect x="24" y="28" width="52" height="84" rx="6" fill={c.lightBg} fillOpacity="0.5" stroke={c.primary} strokeWidth="1" strokeOpacity="0.45" />
      {crown ? (
        // Rey: Crown + Mantle + Suit Scepter
        <g>
          <path d="M35 48 L39 36 L45 43 L50 34 L55 43 L61 36 L65 48 Z" fill="#F59E0B" stroke="#92400E" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="50" cy="57" r="8" fill="#FDE68A" stroke="#78350F" strokeWidth="1.4" />
          <path d="M46 61 Q50 64 54 61" stroke="#78350F" strokeWidth="1.4" fill="none" />
          <path d="M32 104 L36 69 Q50 64 64 69 L68 104 Z" fill={c.primary} stroke="#171717" strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M44 69 L50 104 L56 69" fill="#FFFFFF" fillOpacity="0.35" />
        </g>
      ) : horse ? (
        // Caballo: Stylized Rampant Steed + Rider Helmet
        <g>
          <path
            d="M35 102 L38 78 C38 66 44 58 53 56 L58 44 L66 47 L62 57 C66 63 65 73 60 80 L65 102 Z"
            fill={c.primary}
            stroke="#171717"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="44" r="6.5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.3" />
          <path d="M44 41 L50 34 L56 41 Z" fill="#94A3B8" stroke="#1E293B" strokeWidth="1.2" />
          <path d="M36 86 Q48 79 62 86" stroke="#FFFFFF" strokeWidth="1.4" fill="none" strokeOpacity="0.6" />
        </g>
      ) : (
        // Sota: Page tunic + plumed cap
        <g>
          <path d="M40 46 Q50 34 61 44 L58 49 H42 Z" fill={c.secondary} stroke="#171717" strokeWidth="1.3" />
          <path d="M58 42 Q66 35 68 38" stroke="#F59E0B" strokeWidth="2" fill="none" strokeLinecap="round" />
          <circle cx="50" cy="56" r="7.5" fill="#FDE68A" stroke="#78350F" strokeWidth="1.3" />
          <path d="M36 102 L40 67 H60 L64 102 Z" fill={c.primary} stroke="#171717" strokeWidth="1.4" strokeLinejoin="round" />
          <line x1="50" y1="67" x2="50" y2="102" stroke="#FDE68A" strokeWidth="1.5" />
        </g>
      )}
      {/* Mini suit emblem held in figure center */}
      <g transform="translate(38, 74) scale(0.75)">
        <SuitGlyph suit={suit} className="w-8 h-8" />
      </g>
    </g>
  );
};

function getPipPositions(rank: Rank): Array<[number, number]> {
  switch (rank) {
    case 1:
      return [[50, 70]];
    case 2:
      return [
        [50, 46],
        [50, 94],
      ];
    case 3:
      return [
        [50, 42],
        [50, 70],
        [50, 98],
      ];
    case 4:
      return [
        [37, 47],
        [63, 47],
        [37, 93],
        [63, 93],
      ];
    case 5:
      return [
        [37, 45],
        [63, 45],
        [50, 70],
        [37, 95],
        [63, 95],
      ];
    case 6:
      return [
        [37, 43],
        [63, 43],
        [37, 70],
        [63, 70],
        [37, 97],
        [63, 97],
      ];
    case 7:
      return [
        [37, 42],
        [63, 42],
        [50, 56],
        [37, 72],
        [63, 72],
        [37, 98],
        [63, 98],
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
  const pips = getPipPositions(rank);

  // Classic Spanish "pintas" frame breaks: Oros=0, Copas=1, Espadas=2, Bastos=3
  const pintaBreaks = suit === 'oros' ? 0 : suit === 'copas' ? 1 : suit === 'espadas' ? 2 : 3;

  return (
    <svg viewBox="0 0 100 140" className="w-full h-full select-none" aria-hidden="true">
      <defs>
        <linearGradient id={`mat-oro-${suit}-${rank}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="50%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={`mat-cristal-${suit}-${rank}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E0F2FE" />
          <stop offset="45%" stopColor="#F5F3FF" />
          <stop offset="100%" stopColor="#BAE6FD" />
        </linearGradient>
        <linearGradient id={`mat-acero-${suit}-${rank}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="50%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={`mat-nacar-${suit}-${rank}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FDF2F8" />
          <stop offset="50%" stopColor="#ECFDF5" />
          <stop offset="100%" stopColor="#EFF6FF" />
        </linearGradient>
      </defs>

      {/* Card Base Surface */}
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
                  : '#FFFDF8'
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

      {/* Cristal geometric facets */}
      {material === 'cristal' && (
        <g opacity="0.32">
          <polygon points="8,8 56,8 28,62 8,48" fill="#FFFFFF" />
          <polygon points="92,132 45,132 76,84 92,98" fill="#7DD3FC" />
        </g>
      )}

      {/* Acero corner rivets */}
      {material === 'acero' && (
        <g fill="#475569">
          <circle cx="9" cy="9" r="1.6" />
          <circle cx="91" cy="9" r="1.6" />
          <circle cx="9" cy="131" r="1.6" />
          <circle cx="91" cy="131" r="1.6" />
        </g>
      )}

      {/* Traditional Spanish Pintas inner border */}
      <rect
        x="7"
        y="7"
        width="86"
        height="126"
        rx="4"
        fill="none"
        stroke={c.primary}
        strokeWidth="1.2"
        strokeOpacity="0.45"
        strokeDasharray={
          pintaBreaks === 0 ? undefined : pintaBreaks === 1 ? '36 6 200' : pintaBreaks === 2 ? '26 5 18 5 200' : '18 4 14 4 14 4 200'
        }
      />

      {/* Top-left rank & suit */}
      <text
        x="11"
        y="22"
        fontSize="14"
        fontWeight="800"
        fontFamily="JetBrains Mono, monospace"
        fill={c.primary}
      >
        {label}
      </text>
      <g transform="translate(10, 24) scale(0.45)">
        <SuitGlyph suit={suit} className="w-8 h-8" />
      </g>

      {/* Bottom-right inverted rank & suit */}
      <g transform="rotate(180 50 70)">
        <text
          x="11"
          y="22"
          fontSize="14"
          fontWeight="800"
          fontFamily="JetBrains Mono, monospace"
          fill={c.primary}
        >
          {label}
        </text>
        <g transform="translate(10, 24) scale(0.45)">
          <SuitGlyph suit={suit} className="w-8 h-8" />
        </g>
      </g>

      {/* Center Card Art */}
      {isCourt ? (
        <CourtIllustration suit={suit} rank={rank as 10 | 11 | 12} />
      ) : rank === 1 ? (
        // Ornate As centerpiece
        <g>
          <circle cx="50" cy="70" r="24" fill={c.lightBg} fillOpacity="0.55" stroke={c.primary} strokeWidth="1.2" strokeDasharray="3 2" />
          <g transform="translate(31, 51)">
            <SuitGlyph suit={suit} className="w-[38px] h-[38px]" />
          </g>
        </g>
      ) : (
        <g>
          {pips.map(([px, py], i) => {
            const size = rank >= 6 ? 15 : 18;
            const half = size / 2;
            return (
              <g key={i} transform={`translate(${px - half}, ${py - half})`}>
                <SuitGlyph suit={suit} className={`w-[${size}px] h-[${size}px]`} />
              </g>
            );
          })}
        </g>
      )}

      {/* Seal Wax Stamp */}
      {seal !== 'none' && (
        <g transform="translate(76, 18)">
          <circle
            cx="0"
            cy="0"
            r="9.5"
            fill={seal === 'rojo' ? '#DC2626' : '#F59E0B'}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <circle
            cx="0"
            cy="0"
            r="6"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="1"
            strokeDasharray="2 1.5"
          />
          <path d="M-2.5 0 L0 -3 L2.5 0 L0 3 Z" fill="#FFFFFF" />
        </g>
      )}

      {/* Debilitated X overlay */}
      {debilitated && (
        <g>
          <rect x="2" y="2" width="96" height="136" rx="8" fill="#171717" fillOpacity="0.45" />
          <line x1="16" y1="20" x2="84" y2="120" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
          <line x1="84" y1="20" x2="16" y2="120" stroke="#EF4444" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
