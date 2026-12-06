import React from 'react';
import { FastForward, Play, ShieldAlert } from 'lucide-react';
import {
  BOSS_CATALOG,
  SKIP_TAG_CATALOG,
  getBlindTargetScore,
} from '../data/catalog';
import { BossArtworkSvg } from '../svg/ItemArt';
import type { RunState } from '../types';

interface BlindSelectorProps {
  run: RunState;
  onStartBlind: (blindIndex: 0 | 1 | 2) => void;
  onSkipSmallBlind: () => void;
}

export const BlindSelector: React.FC<BlindSelectorProps> = ({
  run,
  onStartBlind,
  onSkipSmallBlind,
}) => {
  const bossId = run.bossByAnte[(run.ante - 1) % run.bossByAnte.length];
  const boss = BOSS_CATALOG[bossId];
  const skipTag = SKIP_TAG_CATALOG[run.smallSkipTag];

  const blinds: Array<{
    index: 0 | 1 | 2;
    title: string;
    reward: string;
    target: number;
    isBoss: boolean;
  }> = [
    {
      index: 0,
      title: 'Ciega Pequeña',
      reward: '3 Doblones + Interés',
      target: getBlindTargetScore(run.ante, 0, run.deckId, null),
      isBoss: false,
    },
    {
      index: 1,
      title: 'Ciega Grande',
      reward: '4 Doblones + Interés',
      target: getBlindTargetScore(run.ante, 1, run.deckId, null),
      isBoss: false,
    },
    {
      index: 2,
      title: boss.name,
      reward: '6 Doblones + Interés',
      target: getBlindTargetScore(run.ante, 2, run.deckId, bossId),
      isBoss: true,
    },
  ];

  return (
    <section className="mx-auto max-w-4xl py-6 px-4 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-4">
        <div>
          <p className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
            Progresión · Apuesta {run.ante} de {run.endlessMode ? 'Modo Infinito' : '8'}
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
            Elige tu siguiente Ciega
          </h2>
        </div>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Supera la Ciega Jefe para avanzar a la Apuesta {run.ante + 1}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {blinds.map((b) => {
          const isCurrent = run.currentBlindIndex === b.index;
          const isDone = run.currentBlindIndex > b.index;

          return (
            <div
              key={b.index}
              className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                isCurrent
                  ? 'border-neutral-900 dark:border-white bg-white dark:bg-neutral-900 shadow-lg'
                  : isDone
                    ? 'border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/40 opacity-55'
                    : 'border-neutral-200 dark:border-neutral-800 bg-white/60 dark:bg-neutral-900/60 opacity-75'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
                    {b.isBoss ? 'Ciega Jefe' : b.index === 0 ? 'Ronda 1' : 'Ronda 2'}
                  </span>
                  {isDone && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      Superada
                    </span>
                  )}
                  {isCurrent && (
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                      Actual
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {b.isBoss ? (
                    <BossArtworkSvg id={bossId} className="w-11 h-11 shrink-0" />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800 font-mono-tabular text-sm font-extrabold text-neutral-800 dark:text-neutral-200">
                      {b.index + 1}
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-extrabold text-neutral-900 dark:text-white leading-tight">
                      {b.title}
                    </h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                      {b.reward}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
                  <div className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
                    Objetivo mínimo
                  </div>
                  <div className="font-mono-tabular text-2xl font-extrabold text-neutral-900 dark:text-white">
                    {b.target.toLocaleString('es-ES')} pts
                  </div>
                </div>

                {b.isBoss && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50/70 dark:bg-red-950/30 p-3 text-xs text-red-800 dark:text-red-300">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{boss.description}</span>
                  </div>
                )}

                {b.index === 0 && (
                  <div className="rounded-xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/70 dark:bg-amber-950/20 p-3">
                    <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">
                      Al omitir: {skipTag.name}
                    </div>
                    <p className="mt-0.5 text-xs text-amber-700 dark:text-amber-400 leading-snug">
                      {skipTag.description}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-2">
                <button
                  type="button"
                  disabled={!isCurrent}
                  onClick={() => onStartBlind(b.index)}
                  className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-neutral-900 dark:bg-white px-4 py-2.5 text-sm font-bold text-white dark:text-neutral-950 hover:opacity-90 disabled:opacity-35 disabled:cursor-not-allowed transition-opacity whitespace-nowrap"
                >
                  <Play className="w-4 h-4" />
                  Jugar Ciega
                </button>

                {b.index === 0 && isCurrent && (
                  <button
                    type="button"
                    onClick={onSkipSmallBlind}
                    className="w-full inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 py-2 text-xs font-bold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
                  >
                    <FastForward className="w-4 h-4" />
                    Omitir y reclamar Etiqueta
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
