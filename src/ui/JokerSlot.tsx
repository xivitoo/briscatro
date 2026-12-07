import React from 'react';
import { ArrowLeft, ArrowRight, Coins, Info } from 'lucide-react';
import { JOKER_CATALOG } from '../data/catalog';
import { JokerArtworkSvg } from '../svg/ItemArt';
import type { JokerInstance } from '../types';
import { ViewportTooltip } from './Tooltip';

interface JokerSlotProps {
  joker: JokerInstance;
  index: number;
  total: number;
  debilitated?: boolean;
  highlighted?: boolean;
  popText?: string | null;
  canReorder?: boolean;
  canSell?: boolean;
  onMoveLeft?: () => void;
  onMoveRight?: () => void;
  onSell?: () => void;
  onDragStart?: (index: number) => void;
  onDragOver?: (e: React.DragEvent, index: number) => void;
  onDrop?: (index: number) => void;
  onInspectMobile?: () => void;
}

const RARITY_STYLES: Record<string, string> = {
  Común: 'border-neutral-300 dark:border-neutral-700',
  'Poco Común': 'border-emerald-500/60 dark:border-emerald-500/50',
  Raro: 'border-red-500/60 dark:border-red-500/50',
  Legendario: 'border-amber-500/80 dark:border-amber-400/70',
};

export const JokerSlot: React.FC<JokerSlotProps> = ({
  joker,
  index,
  total,
  debilitated = false,
  highlighted = false,
  popText = null,
  canReorder = true,
  canSell = false,
  onMoveLeft,
  onMoveRight,
  onSell,
  onDragStart,
  onDragOver,
  onDrop,
  onInspectMobile,
}) => {
  const def = JOKER_CATALOG[joker.id];

  const liveProgress =
    (joker.id === 'siete_muestra' ||
      joker.id === 'croupier_corrupto' ||
      joker.id === 'el_mesonero' ||
      joker.id === 'el_cantaor') &&
    joker.bonusMult > 0
      ? `Acumulado: +${joker.bonusMult} Mult`
      : (joker.id === 'puro_arrastre' || joker.id === 'furia_tablero') && joker.xMultBonus > 0
        ? `Acumulado: x${(1 + joker.xMultBonus).toFixed(2)} Mult`
        : undefined;

  return (
    <div
      draggable={canReorder}
      onDragStart={() => onDragStart?.(index)}
      onDragOver={(e) => {
        if (canReorder) {
          e.preventDefault();
          onDragOver?.(e, index);
        }
      }}
      onDrop={() => canReorder && onDrop?.(index)}
      className={`relative overflow-hidden flex flex-col items-center rounded-xl border bg-white dark:bg-neutral-900 p-2 transition-transform duration-150 ${
        RARITY_STYLES[def.rarity]
      } ${def.rarity === 'Legendario' ? 'foil-shimmer' : ''} ${
        highlighted
          ? 'ring-2 ring-amber-400 -translate-y-1.5 scale-105 shadow-lg shadow-amber-500/25'
          : 'shadow-sm hover:-translate-y-0.5'
      } ${debilitated ? 'opacity-50 grayscale' : ''} w-[104px] sm:w-[116px] shrink-0`}
    >
      {popText && (
        <div className="pointer-events-none absolute -top-7 left-1/2 z-40 whitespace-nowrap rounded-md bg-amber-500 px-2 py-0.5 text-xs font-bold font-mono-tabular text-neutral-950 shadow-lg animate-float-pop">
          {popText}
        </div>
      )}

      <ViewportTooltip
        title={def.name}
        subtitle={def.rarity}
        body={def.description}
        extra={
          debilitated
            ? 'Debilitado por El Inquisidor: muévelo fuera de la izquierda.'
            : liveProgress
        }
      >
        <div className="flex flex-col items-center cursor-help">
          <JokerArtworkSvg id={joker.id} className="w-11 h-11 sm:w-12 sm:h-12" />
          <span className="mt-1.5 w-full truncate text-center text-[11px] font-bold text-neutral-900 dark:text-neutral-100 max-w-[96px]">
            {def.name}
          </span>
          <span className="text-[10px] font-mono-tabular text-neutral-500 dark:text-neutral-400 truncate max-w-[96px]">
            {liveProgress ? liveProgress.replace('Acumulado: ', '') : def.shortHint}
          </span>
        </div>
      </ViewportTooltip>

      <div className="mt-1.5 flex items-center justify-center gap-1 w-full">
        {canReorder && (
          <>
            <button
              type="button"
              disabled={index === 0}
              onClick={onMoveLeft}
              aria-label={`Mover ${def.name} a la izquierda`}
              className="inline-flex items-center justify-center min-w-[28px] min-h-[28px] rounded border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-30"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={index === total - 1}
              onClick={onMoveRight}
              aria-label={`Mover ${def.name} a la derecha`}
              className="inline-flex items-center justify-center min-w-[28px] min-h-[28px] rounded border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-30"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </>
        )}

        {onInspectMobile && (
          <button
            type="button"
            onClick={onInspectMobile}
            aria-label={`Detalles de ${def.name}`}
            className="lg:hidden inline-flex items-center justify-center min-w-[28px] min-h-[28px] rounded border border-neutral-200 dark:border-neutral-700 text-neutral-600 dark:text-neutral-300"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {canSell && onSell && (
        <button
          type="button"
          onClick={onSell}
          className="mt-1.5 w-full inline-flex items-center justify-center gap-1 rounded-md bg-neutral-100 dark:bg-neutral-800 hover:bg-red-50 dark:hover:bg-red-950/50 border border-neutral-200 dark:border-neutral-700 py-1 text-[11px] font-semibold font-mono-tabular text-neutral-800 dark:text-neutral-200 hover:text-red-700 dark:hover:text-red-300 transition-colors"
        >
          <Coins className="w-3 h-3 text-amber-500" />
          Vender +{joker.sellValue}
        </button>
      )}
    </div>
  );
};
