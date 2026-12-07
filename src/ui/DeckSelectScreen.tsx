import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Download,
  Lock,
  Moon,
  Play,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { STARTER_DECKS } from '../data/catalog';
import { withBasePath } from '../services/pwa';
import { KofiCupSvg } from '../svg/ItemArt';
import type { PersistentRecords, StarterDeckId } from '../types';
import { KOFI_URL } from './KofiToast';
import { LOGO_PATH, SUITE_URL } from './SidebarHUD';

interface DeckSelectScreenProps {
  records: PersistentRecords;
  hasSavedRun: boolean;
  darkMode: boolean;
  muted: boolean;
  canInstallPwa: boolean;
  onToggleTheme: () => void;
  onToggleMute: () => void;
  onInstallPwa: () => void;
  onOpenGuide: () => void;
  onResumeRun: () => void;
  onStartNewRun: (deckId: StarterDeckId) => void;
}

const DECK_ORDER: StarterDeckId[] = [
  'clasica',
  'oros',
  'caos',
  'sin_muestra',
  'arrastre_eterno',
  'cristal',
];

export const DeckSelectScreen: React.FC<DeckSelectScreenProps> = ({
  records,
  hasSavedRun,
  darkMode,
  muted,
  canInstallPwa,
  onToggleTheme,
  onToggleMute,
  onInstallPwa,
  onOpenGuide,
  onResumeRun,
  onStartNewRun,
}) => {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#fafafa] dark:bg-[#0f0f0f] text-neutral-900 dark:text-white">
      {/* Top Bar */}
      <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={withBasePath(LOGO_PATH)}
              alt="Logo oficial de Briscatro by XivIoT"
              className="w-10 h-10 rounded-lg object-cover bg-black border border-neutral-200 dark:border-neutral-700 shrink-0"
            />
            <span className="text-base sm:text-lg font-extrabold tracking-tight truncate">
              Briscatro by XivIoT
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={SUITE_URL}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 px-3 py-2 text-xs sm:text-sm font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden xs:inline sm:inline">Volver a la Suite</span>
              <span className="sm:hidden">Suite</span>
            </a>
            {canInstallPwa && (
              <button
                type="button"
                onClick={onInstallPwa}
                aria-label="Instalar aplicación"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-neutral-900 dark:bg-white px-3 py-2 text-xs sm:text-sm font-bold text-white dark:text-neutral-950 whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span className="hidden sm:inline">Instalar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Activar sonido' : 'Silenciar audio'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Alternar tema"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl px-4 sm:px-6 py-6 sm:py-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-6 items-center">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-neutral-500 dark:text-neutral-400">
              <span>Brisca Española</span>
              <span aria-hidden="true">·</span>
              <span>Deckbuilder Roguelike</span>
              <span aria-hidden="true">·</span>
              <span>100 % Offline</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900 dark:text-white leading-[1.1]">
              Briscatro by XivIoT
            </h1>
            <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 max-w-2xl leading-relaxed">
              Domina la baraja española en 8 Apuestas progresivas. Combina Parroquianos, Conjuros,
              Cantes de las Cuarenta y el Arrastre obligatorio para multiplicar tus Fichas hasta el infinito.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {hasSavedRun && (
                <button
                  type="button"
                  onClick={onResumeRun}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-3 text-sm sm:text-base font-extrabold text-white shadow-lg transition-colors whitespace-nowrap"
                >
                  <Play className="w-4 h-4" />
                  Continuar Partida
                </button>
              )}

              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 px-5 py-3 text-sm sm:text-base font-bold text-neutral-900 dark:text-white shadow-sm transition-colors whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-amber-500" />
                Cómo jugar y mecánicas
              </button>
            </div>
          </div>

          {/* Records & Emblem */}
          <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 flex items-center gap-5">
            <img
              src={withBasePath(LOGO_PATH)}
              alt="Emblema de Briscatro by XivIoT"
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover bg-black border border-neutral-200 dark:border-neutral-700 shrink-0"
            />
            <div className="grid grid-cols-2 gap-3.5 flex-1">
              <div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  Mayor baza
                </div>
                <div className="font-mono-tabular text-xl font-extrabold text-amber-600 dark:text-amber-400">
                  {records.bestBaza.toLocaleString('es-ES')}
                </div>
              </div>
              <div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  Récord run
                </div>
                <div className="font-mono-tabular text-xl font-extrabold">
                  {records.highScoreRun.toLocaleString('es-ES')}
                </div>
              </div>
              <div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  Runs ganadas
                </div>
                <div className="font-mono-tabular text-xl font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Trophy className="w-4 h-4" />
                  {records.runsWon}
                </div>
              </div>
              <div>
                <div className="text-xs text-neutral-500 dark:text-neutral-400">
                  Barajas
                </div>
                <div className="font-mono-tabular text-xl font-extrabold">
                  {records.unlockedDecks.length}/6
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Starter Decks */}
        <div className="space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-neutral-900 dark:text-white">
            Selecciona tu Baraja Inicial
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {DECK_ORDER.map((deckId) => {
              const deck = STARTER_DECKS[deckId];
              const unlocked = records.unlockedDecks.includes(deckId);
              return (
                <div
                  key={deckId}
                  className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${
                    unlocked
                      ? 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 hover:border-neutral-900 dark:hover:border-white shadow-sm'
                      : 'border-neutral-200 dark:border-neutral-800 bg-neutral-100/70 dark:bg-neutral-900/40 opacity-65'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs sm:text-sm font-semibold text-neutral-500 dark:text-neutral-400">
                        {unlocked ? 'Disponible' : 'Bloqueada'}
                      </span>
                      {!unlocked && <Lock className="w-4 h-4 text-neutral-400" />}
                    </div>
                    <h3 className="text-lg font-extrabold text-neutral-900 dark:text-white">
                      {deck.name}
                    </h3>
                    <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                      {unlocked ? deck.description : deck.unlockRequirementText}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => onStartNewRun(deckId)}
                    className="mt-5 w-full inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-neutral-900 dark:bg-white px-4 py-3 text-sm font-bold text-white dark:text-neutral-950 hover:opacity-90 disabled:opacity-35 disabled:cursor-not-allowed transition-opacity whitespace-nowrap"
                  >
                    <Play className="w-4 h-4" />
                    {unlocked ? 'Nueva Partida' : 'Bloqueada'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
            Briscatro by XivIoT · PWA Roguelike de Brisca Española
          </p>
          <a
            href={KOFI_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 px-4 py-2 text-xs sm:text-sm font-bold text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors"
          >
            <KofiCupSvg className="w-4 h-4" />
            Donación
          </a>
        </div>
      </footer>
    </div>
  );
};
