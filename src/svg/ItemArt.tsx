import React from 'react';
import type { BossId, ConsumableId, JokerId, VoucherId } from '../types';

export const KofiCupSvg: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      d="M4 7H17V14C17 17.3137 14.3137 20 11 20H10C6.68629 20 4 17.3137 4 14V7Z"
      fill="currentColor"
      fillOpacity="0.16"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <path
      d="M17 8.5H19C20.3807 8.5 21.5 9.61929 21.5 11C21.5 12.3807 20.3807 13.5 19 13.5H17"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <path
      d="M10.5 14.8C10.5 14.8 8 13.1 8 11.4C8 10.45 8.75 9.7 9.65 9.7C10.15 9.7 10.5 9.95 10.5 10.2C10.5 9.95 10.85 9.7 11.35 9.7C12.25 9.7 13 10.45 13 11.4C13 13.1 10.5 14.8 10.5 14.8Z"
      fill="#EF4444"
    />
  </svg>
);

export const JokerArtworkSvg: React.FC<{ id: JokerId; className?: string }> = ({
  id,
  className = 'w-14 h-14',
}) => {
  const palette: Record<JokerId, { bg: string; fg: string; accent: string }> = {
    el_abuelo: { bg: '#F5F5F4', fg: '#292524', accent: '#D97706' },
    siete_muestra: { bg: '#FEF3C7', fg: '#92400E', accent: '#2563EB' },
    las_cuarenta: { bg: '#FEE2E2', fg: '#991B1B', accent: '#F59E0B' },
    fiebre_oro: { bg: '#FEF3C7', fg: '#B45309', accent: '#F59E0B' },
    matagigantes: { bg: '#E0E7FF', fg: '#1E3A8A', accent: '#EF4444' },
    el_tahur: { bg: '#F3E8FF', fg: '#581C87', accent: '#F59E0B' },
    borracho_taberna: { bg: '#FEE2E2', fg: '#7F1D1D', accent: '#B45309' },
    carta_blanca: { bg: '#F1F5F9', fg: '#1E293B', accent: '#64748B' },
    el_espadachin: { bg: '#DBEAFE', fg: '#1E3A8A', accent: '#3B82F6' },
    copas_llenas: { bg: '#FCE7F3', fg: '#831843', accent: '#DC2626' },
    bastos_pesados: { bg: '#DCFCE7', fg: '#14532D', accent: '#16A34A' },
    la_cartomante: { bg: '#EDE9FE', fg: '#4C1D95', accent: '#A855F7' },
    el_prestamista: { bg: '#FEF2F2', fg: '#7F1D1D', accent: '#171717' },
    puro_arrastre: { bg: '#FFEDD5', fg: '#7C2D12', accent: '#EA580C' },
    rey_mesa: { bg: '#FEF3C7', fg: '#78350F', accent: '#DC2626' },
    as_manga: { bg: '#E0F2FE', fg: '#0C4A6E', accent: '#0284C7' },
    doble_triunfo: { bg: '#FEF9C3', fg: '#713F12', accent: '#CA8A04' },
    croupier_corrupto: { bg: '#E2E8F0', fg: '#0F172A', accent: '#DC2626' },
    coleccionista: { bg: '#ECFDF5', fg: '#064E3B', accent: '#10B981' },
    leyenda_meson: { bg: '#171717', fg: '#FAFAFA', accent: '#F59E0B' },
    el_mesonero: { bg: '#FFF7ED', fg: '#7C2D12', accent: '#F97316' },
    el_imitador: { bg: '#ECFEFF', fg: '#164E63', accent: '#06B6D4' },
    rey_loco: { bg: '#FEF2F2', fg: '#991B1B', accent: '#F59E0B' },
    todo_al_rojo: { bg: '#FFE4E6', fg: '#881337', accent: '#E11D48' },
    furia_tablero: { bg: '#FAF5FF', fg: '#581C87', accent: '#D946EF' },
    el_cantaor: { bg: '#FEFCE8', fg: '#713F12', accent: '#EA580C' },
    caos_mazo: { bg: '#1E1B4B', fg: '#E0E7FF', accent: '#38BDF8' },
    mano_fantasma: { bg: '#0F172A', fg: '#F8FAFC', accent: '#A855F7' },
  };
  const p = palette[id];

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="2" y="2" width="60" height="60" rx="10" fill={p.bg} stroke={p.fg} strokeWidth="2" />
      <circle cx="32" cy="32" r="21" fill="none" stroke={p.accent} strokeWidth="1.2" strokeDasharray="3 2" />
      {id === 'el_abuelo' && (
        <g>
          <circle cx="32" cy="28" r="10" fill="#FDE68A" stroke={p.fg} strokeWidth="2" />
          <path d="M22 25 C22 15 42 15 42 25" fill="#78350F" />
          <path d="M24 33 Q32 45 40 33 Z" fill="#FFFFFF" stroke={p.fg} strokeWidth="1.4" />
          <circle cx="28" cy="27" r="1.4" fill={p.fg} />
          <circle cx="36" cy="27" r="1.4" fill={p.fg} />
        </g>
      )}
      {id === 'siete_muestra' && (
        <g>
          <rect x="20" y="14" width="24" height="36" rx="4" fill="#FFFFFF" stroke={p.fg} strokeWidth="2" />
          <text x="32" y="38" textAnchor="middle" fontSize="20" fontWeight="800" fill={p.accent}>7</text>
          <path d="M44 16 L50 12 L48 20" stroke={p.fg} strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}
      {id === 'las_cuarenta' && (
        <g>
          <path d="M18 38 L22 20 L29 28 L32 18 L35 28 L42 20 L46 38 Z" fill={p.accent} stroke={p.fg} strokeWidth="2" />
          <text x="32" y="51" textAnchor="middle" fontSize="13" fontWeight="800" fill={p.fg}>40</text>
        </g>
      )}
      {id === 'fiebre_oro' && (
        <g>
          <circle cx="27" cy="36" r="11" fill="#F59E0B" stroke={p.fg} strokeWidth="2" />
          <circle cx="38" cy="26" r="11" fill="#FDE68A" stroke={p.fg} strokeWidth="2" />
          <circle cx="38" cy="26" r="5" fill="#F59E0B" />
        </g>
      )}
      {id === 'matagigantes' && (
        <g>
          <path d="M20 46 L44 18" stroke={p.accent} strokeWidth="4" strokeLinecap="round" />
          <path d="M18 40 L26 48" stroke={p.fg} strokeWidth="3" strokeLinecap="round" />
          <text x="23" y="27" fontSize="14" fontWeight="800" fill={p.fg}>2</text>
          <text x="38" y="47" fontSize="12" fontWeight="800" fill={p.accent}>As</text>
        </g>
      )}
      {id === 'el_tahur' && (
        <g>
          <rect x="17" y="18" width="16" height="16" rx="3" fill="#FFFFFF" stroke={p.fg} strokeWidth="2" />
          <circle cx="25" cy="26" r="2" fill={p.accent} />
          <rect x="31" y="30" width="16" height="16" rx="3" fill="#FFFFFF" stroke={p.fg} strokeWidth="2" />
          <circle cx="36" cy="35" r="1.8" fill={p.fg} />
          <circle cx="42" cy="41" r="1.8" fill={p.fg} />
        </g>
      )}
      {id === 'borracho_taberna' && (
        <g>
          <path d="M22 20 H42 L40 44 H24 Z" fill="#F59E0B" stroke={p.fg} strokeWidth="2" />
          <path d="M42 24 H47 V36 H41" stroke={p.fg} strokeWidth="2" fill="none" />
          <path d="M21 20 Q27 14 32 18 Q37 14 43 20 Z" fill="#FFFFFF" stroke={p.fg} strokeWidth="1.5" />
        </g>
      )}
      {id === 'carta_blanca' && (
        <g>
          <rect x="21" y="15" width="22" height="34" rx="3" fill="#FFFFFF" stroke={p.fg} strokeWidth="2" />
          <text x="32" y="36" textAnchor="middle" fontSize="13" fontWeight="800" fill={p.fg}>2-7</text>
        </g>
      )}
      {id === 'el_espadachin' && (
        <g>
          <path d="M18 46 L46 18" stroke={p.accent} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M46 46 L18 18" stroke={p.fg} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="32" r="4" fill="#F59E0B" stroke={p.fg} strokeWidth="1.5" />
        </g>
      )}
      {id === 'copas_llenas' && (
        <g>
          <path d="M21 18 H43 L40 32 C39 37 35 39 32 39 C29 39 25 37 24 32 Z" fill={p.accent} stroke={p.fg} strokeWidth="2" />
          <path d="M32 39 V48 M25 48 H39" stroke={p.fg} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {id === 'bastos_pesados' && (
        <g>
          <path d="M24 48 L28 16 C29 12 35 12 36 16 L40 48 Z" fill={p.accent} stroke={p.fg} strokeWidth="2" />
          <path d="M26 24 L20 21 M38 30 L44 27" stroke={p.fg} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {id === 'la_cartomante' && (
        <g>
          <circle cx="32" cy="30" r="13" fill={p.accent} fillOpacity="0.25" stroke={p.fg} strokeWidth="2" />
          <path d="M32 21 L35 28 L42 30 L35 32 L32 39 L29 32 L22 30 L29 28 Z" fill={p.accent} />
          <path d="M22 47 H42" stroke={p.fg} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {id === 'el_prestamista' && (
        <g>
          <rect x="18" y="20" width="28" height="24" rx="4" fill="#FFFFFF" stroke={p.fg} strokeWidth="2" />
          <text x="32" y="37" textAnchor="middle" fontSize="14" fontWeight="800" fill="#DC2626">-15</text>
        </g>
      )}
      {id === 'puro_arrastre' && (
        <g>
          <path d="M16 32 H44 M36 23 L46 32 L36 41" stroke={p.accent} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="22" cy="32" r="4" fill={p.fg} />
        </g>
      )}
      {id === 'rey_mesa' && (
        <g>
          <path d="M16 42 L20 22 L28 31 L32 19 L36 31 L44 22 L48 42 Z" fill="#F59E0B" stroke={p.fg} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="17" r="2.5" fill={p.accent} />
        </g>
      )}
      {id === 'as_manga' && (
        <g>
          <path d="M16 42 L34 24 L46 36 L28 52 Z" fill="#1E293B" stroke={p.fg} strokeWidth="1.5" />
          <rect x="28" y="14" width="20" height="28" rx="3" fill="#FFFFFF" stroke={p.fg} strokeWidth="2" />
          <text x="38" y="32" textAnchor="middle" fontSize="13" fontWeight="800" fill={p.accent}>As</text>
        </g>
      )}
      {id === 'doble_triunfo' && (
        <g>
          <circle cx="25" cy="32" r="11" fill="#F59E0B" stroke={p.fg} strokeWidth="2" />
          <circle cx="39" cy="32" r="11" fill="#FDE68A" stroke={p.fg} strokeWidth="2" />
          <path d="M32 21 V43" stroke={p.fg} strokeWidth="1.5" strokeDasharray="2 2" />
        </g>
      )}
      {id === 'croupier_corrupto' && (
        <g>
          <rect x="18" y="26" width="28" height="12" rx="6" fill={p.fg} />
          <path d="M22 26 L24 16 H40 L42 26" fill={p.fg} />
          <rect x="24" y="23" width="16" height="3" fill={p.accent} />
          <text x="32" y="48" textAnchor="middle" fontSize="11" fontWeight="800" fill={p.accent}>+3M</text>
        </g>
      )}
      {id === 'coleccionista' && (
        <g>
          <rect x="16" y="18" width="18" height="26" rx="3" fill="#FFFFFF" stroke={p.fg} strokeWidth="1.8" />
          <rect x="30" y="22" width="18" height="26" rx="3" fill="#FDE68A" stroke={p.accent} strokeWidth="1.8" />
          <circle cx="39" cy="35" r="4" fill={p.accent} />
        </g>
      )}
      {id === 'leyenda_meson' && (
        <g>
          <circle cx="32" cy="32" r="16" fill={p.accent} fillOpacity="0.2" stroke={p.accent} strokeWidth="2" />
          <path
            d="M32 14 L36 26 L48 26 L38 34 L42 46 L32 38 L22 46 L26 34 L16 26 L28 26 Z"
            fill={p.accent}
          />
        </g>
      )}
      {id === 'el_mesonero' && (
        <g>
          <path d="M32 14 C38 22 43 27 43 35 C43 42 38 47 32 47 C26 47 21 42 21 35 C21 29 25 25 27 22 C28 26 31 27 32 14 Z" fill={p.accent} stroke={p.fg} strokeWidth="2" />
          <path d="M32 29 C35 33 37 36 37 39 C37 42 35 44 32 44 C29 44 27 42 27 39 C27 36 29 33 32 29 Z" fill="#FDE68A" />
        </g>
      )}
      {id === 'el_imitador' && (
        <g>
          <rect x="15" y="16" width="18" height="28" rx="3" fill="#FFFFFF" stroke={p.fg} strokeWidth="2" />
          <rect x="31" y="20" width="18" height="28" rx="3" fill={p.accent} fillOpacity="0.3" stroke={p.accent} strokeWidth="2" strokeDasharray="3 2" />
          <path d="M25 32 H39 M35 28 L39 32 L35 36" stroke={p.fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      )}
      {id === 'rey_loco' && (
        <g>
          <path d="M16 40 L20 20 L27 29 L32 16 L37 29 L44 20 L48 40 Z" fill={p.accent} stroke={p.fg} strokeWidth="2" />
          <circle cx="26" cy="45" r="2.2" fill={p.fg} />
          <circle cx="38" cy="45" r="2.2" fill={p.fg} />
          <path d="M26 48 Q32 52 38 48" stroke={p.fg} strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      )}
      {id === 'todo_al_rojo' && (
        <g>
          <circle cx="25" cy="32" r="10" fill="#F59E0B" stroke={p.fg} strokeWidth="2" />
          <path d="M34 22 H48 L45 34 C44 38 42 40 41 40 C40 40 38 38 37 34 Z" fill={p.accent} stroke={p.fg} strokeWidth="2" />
        </g>
      )}
      {id === 'furia_tablero' && (
        <g>
          <path d="M22 16 L40 16 L32 30 L44 30 L24 50 L29 34 L19 34 Z" fill={p.accent} stroke={p.fg} strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      )}
      {id === 'el_cantaor' && (
        <g>
          <circle cx="26" cy="40" r="6" fill={p.accent} stroke={p.fg} strokeWidth="2" />
          <circle cx="40" cy="36" r="5" fill={p.accent} stroke={p.fg} strokeWidth="2" />
          <path d="M32 40 V19 L45 16 V36" stroke={p.fg} strokeWidth="2.5" fill="none" strokeLinejoin="round" />
        </g>
      )}
      {id === 'caos_mazo' && (
        <g>
          <circle cx="32" cy="32" r="15" fill="none" stroke={p.accent} strokeWidth="2.5" strokeDasharray="5 3" />
          <path d="M22 26 Q32 16 42 26 Q32 36 22 26 Z" fill={p.accent} fillOpacity="0.35" stroke={p.fg} strokeWidth="1.8" />
          <circle cx="32" cy="26" r="3" fill="#F59E0B" />
          <text x="32" y="47" textAnchor="middle" fontSize="11" fontWeight="800" fill={p.fg}>x2.5</text>
        </g>
      )}
      {id === 'mano_fantasma' && (
        <g>
          <path d="M22 44 V26 C22 23 25 23 25 26 V32 M25 22 C25 19 29 19 29 22 V32 M29 20 C29 17 33 17 33 20 V32 M33 22 C33 19 37 19 37 22 V34 L40 30 C42 28 45 30 43 33 L37 44 Z" fill={p.accent} fillOpacity="0.35" stroke={p.fg} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};

export const ConsumableArtworkSvg: React.FC<{ id: ConsumableId; className?: string }> = ({
  id,
  className = 'w-10 h-10',
}) => {
  const isRegla = id.startsWith('regla_');
  const isPacto = id.startsWith('pacto_');
  const bg = isRegla ? '#DBEAFE' : isPacto ? '#FEE2E2' : '#EDE9FE';
  const stroke = isRegla ? '#1E40AF' : isPacto ? '#991B1B' : '#5B21B6';
  const accent = isRegla ? '#2563EB' : isPacto ? '#DC2626' : '#7C3AED';

  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" rx="9" fill={bg} stroke={stroke} strokeWidth="2" />
      {isRegla ? (
        <g>
          <rect x="12" y="11" width="24" height="26" rx="3" fill="#FFFFFF" stroke={stroke} strokeWidth="1.8" />
          <line x1="16" y1="18" x2="32" y2="18" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="24" x2="29" y2="24" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
          <line x1="16" y1="30" x2="26" y2="30" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
        </g>
      ) : isPacto ? (
        <g>
          <circle cx="24" cy="24" r="12" fill="none" stroke={accent} strokeWidth="2" />
          <path d="M24 12 L33 32 L15 20 L33 20 L15 32 Z" fill="none" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      ) : (
        <g>
          <path
            d="M24 10 L28 20 L38 24 L28 28 L24 38 L20 28 L10 24 L20 20 Z"
            fill={accent}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
};

export const VoucherArtworkSvg: React.FC<{ id: VoucherId; className?: string }> = ({
  id,
  className = 'w-10 h-10',
}) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <path
      d="M6 14 H42 V20 C39 20 39 28 42 28 V34 H6 V28 C9 28 9 20 6 20 Z"
      fill="#FEF3C7"
      stroke="#B45309"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <line x1="15" y1="15" x2="15" y2="33" stroke="#D97706" strokeWidth="1.5" strokeDasharray="2 2" />
    <text x="28" y="28" textAnchor="middle" fontSize="11" fontWeight="800" fill="#92400E">
      {id === 'hueco_parroquiano'
        ? '+1P'
        : id === 'mano_ancha'
          ? '+1M'
          : id === 'bolsillo_extra'
            ? '+1C'
            : id === 'reroll_barato'
              ? '-2R'
              : '★L'}
    </text>
  </svg>
);

export const BossArtworkSvg: React.FC<{ id: BossId; className?: string }> = ({
  id,
  className = 'w-10 h-10',
}) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
    <circle cx="24" cy="24" r="21" fill="#171717" stroke="#EF4444" strokeWidth="2.2" />
    <circle cx="24" cy="24" r="15" fill="none" stroke="#F59E0B" strokeWidth="1" strokeDasharray="3 2" />
    <text x="24" y="29" textAnchor="middle" fontSize="13" fontWeight="800" fill="#FAFAFA">
      {id === 'ciego_oros'
        ? 'Ø'
        : id === 'mano_corta'
          ? '-1'
          : id === 'el_farolero'
            ? '?'
            : id === 'sin_triunfo'
              ? '✕'
              : id === 'el_avaro'
                ? '-2D'
                : id === 'arrastre_total'
                  ? '⇒'
                  : id === 'la_muralla'
                    ? '2x'
                    : id === 'el_inquisidor'
                      ? '⚡'
                      : id === 'el_espejo'
                        ? '2-7'
                        : '-1D'}
    </text>
  </svg>
);
