import React from 'react';
import { Award, Flame, RotateCcw, Share, Trophy, X } from 'lucide-react';
import {
  BAZA_TYPES,
  RANK_STRENGTH,
  SUITS,
  SUIT_NAMES,
} from '../data/catalog';
import { SuitGlyph } from '../svg/CardArt';
import type { BazaTypeId, PersistentRecords, RunState } from '../types';
import { PlayingCard } from './PlayingCard';

export const DeckViewerPanel: React.FC<{
  run: RunState;
  onClose?: () => void;
}> = ({ run, onClose }) => {
  const inRoundIds = new Set(run.round?.drawPile.map((c) => c.id) || []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-extrabold text-neutral-900 dark:text-white">
            Baraja Completa ({run.playerDeck.length} cartas)
          </h3>
          {run.round && (
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Quedan {run.round.drawPile.length + (run.round.muestra && !run.round.muestraTaken ? 1 : 0)} cartas sin robar en esta ronda.
            </p>
          )}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar visor de baraja"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="space-y-4">
        {SUITS.map((suit) => {
          const cards = run.playerDeck
            .filter((c) => c.suit === suit)
            .sort((a, b) => RANK_STRENGTH[b.rank] - RANK_STRENGTH[a.rank]);
          return (
            <div
              key={suit}
              className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3"
            >
              <div className="flex items-center gap-2 mb-2.5">
                <SuitGlyph suit={suit} className="w-4 h-4" />
                <span className="text-xs font-extrabold uppercase tracking-wider text-neutral-800 dark:text-neutral-200">
                  {SUIT_NAMES[suit]} ({cards.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {cards.map((c) => (
                  <div
                    key={c.id}
                    className={
                      run.round && !inRoundIds.has(c.id) && run.round.muestra?.id !== c.id
                        ? 'opacity-45'
                        : ''
                    }
                  >
                    <PlayingCard card={c} size="sm" />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const BazaTypesPanel: React.FC<{
  run: RunState;
  onClose?: () => void;
}> = ({ run, onClose }) => {
  const order: BazaTypeId[] = ['blanca', 'figuras', 'brisca', 'fallo', 'arrastre'];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-extrabold text-neutral-900 dark:text-white">
            Tipos de Baza y Reglas
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Jerarquía: As (25) &gt; Tres (20) &gt; Rey (12) &gt; Caballo (10) &gt; Sota (8) &gt; 7..2
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar tipos de baza"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="space-y-2.5">
        {order.map((id) => {
          const info = BAZA_TYPES[id];
          const lvl = run.bazaLevels[id] || 1;
          const chips = info.baseChips + (lvl - 1) * info.chipsPerLevel;
          const mult = info.baseMult + (lvl - 1) * info.multPerLevel;
          return (
            <div
              key={id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-neutral-900 dark:text-white">
                    {info.name}
                  </span>
                  <span className="text-xs font-mono-tabular font-bold text-amber-600 dark:text-amber-400">
                    Niv. {lvl}
                  </span>
                </div>
                <p className="text-xs text-neutral-600 dark:text-neutral-300 mt-0.5">
                  {info.description}
                </p>
              </div>
              <div className="flex items-center gap-1.5 font-mono-tabular text-sm font-extrabold shrink-0">
                <span className="rounded-lg bg-blue-600/15 px-2.5 py-1 text-blue-700 dark:text-blue-300">
                  {chips}
                </span>
                <span className="text-neutral-400">×</span>
                <span className="rounded-lg bg-red-600/15 px-2.5 py-1 text-red-700 dark:text-red-300">
                  {mult}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3.5 text-xs text-neutral-700 dark:text-neutral-300 space-y-1.5 leading-relaxed">
        <p>
          <strong>Cambio del Siete:</strong> Mientras queden cartas en el mazo y tengas el 7 de Triunfo, puedes intercambiarlo por la Muestra antes de jugar.
        </p>
        <p>
          <strong>Cantar las 40 / 20:</strong> Con Rey y Caballo del mismo palo en mano, canta las 40 (Triunfo: +80 base escalables y +3 Doblones) o las 20 (+40 base y +1 Doblón).
        </p>
        <p>
          <strong>Arrastre obligatorio:</strong> Al agotarse el mazo (0 cartas), si sales segundo debes asistir al palo y superar la carta rival si puedes; si no tienes, debes fallar con Triunfo. Todas las bazas ganadas en Arrastre reciben <strong>x1.5 Mult</strong>.
        </p>
      </div>
    </div>
  );
};

export const ModalShell: React.FC<{
  children: React.ReactNode;
  onClose: () => void;
}> = ({ children, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-6"
    onClick={onClose}
  >
    <div
      className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-4 sm:p-6 shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
    </div>
  </div>
);

export const IOSInstallModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <ModalShell onClose={onClose}>
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold text-neutral-900 dark:text-white">
          Instalar Briscatro by XivIoT en iOS
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <ol className="space-y-2.5 text-sm text-neutral-700 dark:text-neutral-300 list-decimal pl-5">
        <li>
          Pulsa el botón <strong className="inline-flex items-center gap-1"><Share className="w-4 h-4 inline" /> Compartir</strong> en la barra inferior de Safari.
        </li>
        <li>Desplázate hacia abajo y selecciona <strong>Añadir a pantalla de inicio</strong>.</li>
        <li>Confirma pulsando <strong>Añadir</strong> para jugar 100 % offline a pantalla completa.</li>
      </ol>
      <button
        type="button"
        onClick={onClose}
        className="w-full min-h-[44px] rounded-xl bg-neutral-900 dark:bg-white text-sm font-bold text-white dark:text-neutral-950"
      >
        Entendido
      </button>
    </div>
  </ModalShell>
);

export const RunEndScreen: React.FC<{
  victory: boolean;
  run: RunState;
  records: PersistentRecords;
  onContinueEndless?: () => void;
  onNewRun: () => void;
}> = ({ victory, run, records, onContinueEndless, onNewRun }) => (
  <section className="mx-auto max-w-xl py-10 px-4">
    <div className="rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 sm:p-8 shadow-xl text-center space-y-5">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950">
        {victory ? <Trophy className="w-8 h-8 text-amber-400" /> : <Flame className="w-8 h-8 text-red-500" />}
      </div>

      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
          Briscatro by XivIoT
        </p>
        <h2 className="mt-1 text-3xl font-extrabold text-neutral-900 dark:text-white">
          {victory ? '¡Victoria en la Apuesta 8!' : 'Fin de la Partida'}
        </h2>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-300">
          {victory
            ? 'Has derrotado todas las Ciegas Jefe. Puedes continuar en Modo Infinito o empezar una nueva run.'
            : `Has caído en la Apuesta ${run.ante}. Tu progreso y récords han quedado guardados.`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 text-left">
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
          <div className="text-xs text-neutral-500">Apuesta alcanzada</div>
          <div className="font-mono-tabular text-xl font-extrabold text-neutral-900 dark:text-white">
            {run.ante}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
          <div className="text-xs text-neutral-500">Mayor baza</div>
          <div className="font-mono-tabular text-xl font-extrabold text-amber-600 dark:text-amber-400">
            {run.bestSingleBaza.toLocaleString('es-ES')}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
          <div className="text-xs text-neutral-500">Puntos totales</div>
          <div className="font-mono-tabular text-xl font-extrabold text-neutral-900 dark:text-white">
            {run.totalPointsEarned.toLocaleString('es-ES')}
          </div>
        </div>
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
          <div className="text-xs text-neutral-500">Récord histórico</div>
          <div className="font-mono-tabular text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {records.highScoreRun.toLocaleString('es-ES')}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        {victory && onContinueEndless && (
          <button
            type="button"
            onClick={onContinueEndless}
            className="flex-1 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-extrabold text-neutral-950 hover:bg-amber-400 transition-colors"
          >
            <Award className="w-4 h-4" />
            Modo Infinito
          </button>
        )}
        <button
          type="button"
          onClick={onNewRun}
          className="flex-1 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-neutral-900 dark:bg-white px-4 py-3 text-sm font-extrabold text-white dark:text-neutral-950 hover:opacity-90 transition-opacity"
        >
          <RotateCcw className="w-4 h-4" />
          Nueva Partida
        </button>
      </div>
    </div>
  </section>
);
