import React, { useState } from 'react';
import { RANK_BASE_CHIPS, RANK_NAMES, SUIT_NAMES } from '../data/catalog';
import { CardBackArt, SpanishCardSvg } from '../svg/CardArt';
import type { CardMaterial, CardSeal, PlayingCardData } from '../types';
import { ViewportTooltip } from './Tooltip';

const MATERIAL_LABELS: Record<CardMaterial, string> = {
  none: '',
  oro: 'Oro (+3 Doblones al ganar)',
  cristal: 'Cristal (x2 Mult · 1/4 rotura)',
  acero: 'Acero (x1.5 Mult en mano)',
  nacarada: 'Nacarada (+12 Mult)',
};

const SEAL_LABELS: Record<CardSeal, string> = {
  none: '',
  rojo: 'Sello Rojo (Reactiva 1 vez)',
  dorado: 'Sello Dorado (+2 Doblones al jugar)',
};

interface PlayingCardProps {
  card: PlayingCardData;
  faceDown?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  selected?: boolean;
  highlighted?: boolean;
  isTrump?: boolean;
  debilitated?: boolean;
  popText?: string | null;
  size?: 'sm' | 'md' | 'lg';
  animType?: 'none' | 'deal' | 'slam' | 'rival-slam';
  animDelayMs?: number;
  onClick?: () => void;
}

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  faceDown = false,
  disabled = false,
  disabledReason,
  selected = false,
  highlighted = false,
  isTrump = false,
  debilitated = false,
  popText = null,
  size = 'md',
  animType = 'none',
  animDelayMs = 0,
  onClick,
}) => {
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });

  const sizeClass =
    size === 'sm'
      ? 'w-[78px] h-[109px] sm:w-[84px] sm:h-[118px]'
      : size === 'lg'
        ? 'w-[106px] h-[148px] sm:w-[118px] sm:h-[166px]'
        : 'w-[96px] h-[134px] sm:w-[110px] sm:h-[154px]';

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || faceDown) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-py * 12).toFixed(2)), ry: Number((px * 12).toFixed(2)) });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0 });

  const totalChips = RANK_BASE_CHIPS[card.rank] + card.bonusChips;
  const title = faceDown ? 'Carta oculta' : `${RANK_NAMES[card.rank]} de ${SUIT_NAMES[card.suit]}`;
  const subtitle = faceDown ? undefined : debilitated ? '0 Fichas' : `${totalChips} Fichas`;

  const bodyParts: string[] = [];
  if (faceDown) {
    bodyParts.push('Jugada boca abajo por El Farolero hasta resolver la baza.');
  } else {
    if (isTrump) bodyParts.push('Palo de Triunfo activo.');
    if (card.material !== 'none') bodyParts.push(MATERIAL_LABELS[card.material]);
    if (card.seal !== 'none') bodyParts.push(SEAL_LABELS[card.seal]);
    if (card.bonusChips > 0) bodyParts.push(`+${card.bonusChips} Fichas permanentes.`);
    if (bodyParts.length === 0) {
      bodyParts.push(`Carta española estándar de ${SUIT_NAMES[card.suit]}.`);
    }
  }

  const animClass =
    animType === 'deal'
      ? 'animate-card-deal'
      : animType === 'slam'
        ? 'animate-card-slam'
        : animType === 'rival-slam'
          ? 'animate-rival-slam'
          : '';

  const cardButton = (
    <div
      style={animType === 'deal' && animDelayMs > 0 ? { animationDelay: `${animDelayMs}ms` } : undefined}
      className={`relative inline-flex flex-col items-center ${animClass}`}
    >
      {popText && (
        <div className="pointer-events-none absolute -top-8 left-1/2 z-40 whitespace-nowrap rounded-md bg-neutral-900 dark:bg-white px-2.5 py-1 text-xs sm:text-sm font-bold font-mono-tabular text-white dark:text-neutral-950 shadow-lg animate-float-pop">
          {popText}
        </div>
      )}

      <button
        type="button"
        onClick={disabled ? undefined : onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-disabled={disabled}
        aria-label={title}
        style={{
          transform: `perspective(650px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) ${
            selected ? 'translateY(-10px)' : highlighted ? 'translateY(-6px) scale(1.05)' : ''
          }`,
        }}
        className={`relative overflow-hidden ${sizeClass} rounded-xl transition-transform duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
          disabled
            ? 'opacity-45 grayscale cursor-not-allowed'
            : onClick
              ? 'cursor-pointer hover:-translate-y-1.5 active:scale-95'
              : 'cursor-default'
        } ${
          selected
            ? 'ring-2 ring-blue-500 shadow-lg shadow-blue-500/25'
            : highlighted
              ? 'ring-2 ring-amber-400 shadow-xl shadow-amber-500/30'
              : 'shadow-md'
        }`}
      >
        {faceDown ? (
          <CardBackArt />
        ) : (
          <SpanishCardSvg
            suit={card.suit}
            rank={card.rank}
            material={card.material}
            seal={card.seal}
            debilitated={debilitated}
          />
        )}

        {!faceDown && isTrump && !debilitated && (
          <span className="pointer-events-none absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded bg-amber-500 px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold tracking-wide text-neutral-950 shadow">
            TRIUNFO
          </span>
        )}

        {!faceDown && card.bonusChips > 0 && (
          <span className="pointer-events-none absolute -top-1.5 -left-1.5 rounded bg-blue-600 px-1.5 py-0.5 text-[11px] font-bold font-mono-tabular text-white shadow">
            +{card.bonusChips}
          </span>
        )}
      </button>
    </div>
  );

  return (
    <ViewportTooltip
      title={title}
      subtitle={subtitle}
      body={bodyParts.join(' · ')}
      extra={disabled && disabledReason ? disabledReason : undefined}
    >
      {cardButton}
    </ViewportTooltip>
  );
};
