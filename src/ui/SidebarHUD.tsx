import React from 'react';
import {
  ArrowLeft,
  BookOpen,
  Coins,
  Download,
  Layers,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BOSS_CATALOG, STARTER_DECKS } from '../data/catalog';
import { withBasePath } from '../services/pwa';
import { BossArtworkSvg, KofiCupSvg } from '../svg/ItemArt';
import type { RunState } from '../types';
import { KOFI_URL } from './KofiToast';

export type MobileTab = 'mesa' | 'parroquianos' | 'bazas';

interface SidebarHUDProps {
  run: RunState;
  liveChips: number;
  liveMult: number;
  liveBazaLabel: string | null;
  darkMode: boolean;
  crtEnabled: boolean;
  muted: boolean;
  canInstallPwa: boolean;
  onToggleTheme: () => void;
  onToggleCrt: () => void;
  onToggleMute: () => void;
  onInstallPwa: () => void;
  onOpenDeck: () => void;
  onOpenBazas: () => void;
  onReturnToMenu: () => void;
  mobileTab: MobileTab;
  onChangeMobileTab: (tab: MobileTab) => void;
}

export const LOGO_PATH = 'assets/aistudio/Gemini_Generated_Image_hq56iphq56iphq56_db28fdf2.jpg';
export const SUITE_URL = 'https://xiviot.com/';

export const DesktopSidebar: React.FC<SidebarHUDProps> = ({
  run,
  liveChips,
  liveMult,
  liveBazaLabel,
  darkMode,
  crtEnabled,
  muted,
  canInstallPwa,
  onToggleTheme,
  onToggleCrt,
  onToggleMute,
  onInstallPwa,
  onOpenDeck,
  onOpenBazas,
  onReturnToMenu,
}) => {
  const round = run.round;
  const blindName = !round
    ? run.shop
      ? 'La Taberna'
      : 'Selección de Ciega'
    : round.blindType === 'small'
      ? 'Ciega Pequeña'
      : round.blindType === 'big'
        ? 'Ciega Grande'
        : round.bossId
          ? BOSS_CATALOG[round.bossId].name
          : 'Ciega Jefe';

  const progressPct = round
    ? Math.min(100, Math.round((round.currentScore / Math.max(1, round.targetScore)) * 100))
    : 0;

  return (
    <aside className="hidden lg:flex lg:w-[368px] xl:w-[392px] shrink-0 flex-col justify-between border-r border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-5 h-screen sticky top-0 overflow-y-auto overscroll-y-contain">
      <div className="space-y-4">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={withBasePath(LOGO_PATH)}
              alt="Logo de Briscatro by XivIoT"
              className="w-10 h-10 rounded-lg object-cover border border-neutral-200 dark:border-neutral-700 shrink-0 bg-black"
            />
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold tracking-tight text-neutral-900 dark:text-white truncate">
                Briscatro by XivIoT
              </h1>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                {STARTER_DECKS[run.deckId].name}
              </p>
            </div>
          </div>

          <a
            href={SUITE_URL}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 px-2.5 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a la Suite
          </a>
        </div>

        {/* Blind & Boss Card */}
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              {round?.blindType === 'boss' ? 'Ciega Jefe' : 'Estado Actual'}
            </span>
            <span className="font-mono-tabular text-xs font-bold text-neutral-700 dark:text-neutral-300">
              Apuesta {run.ante} / {run.endlessMode ? '∞' : '8'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {round?.bossId && <BossArtworkSvg id={round.bossId} className="w-10 h-10 shrink-0" />}
            <div className="min-w-0">
              <div className="text-base font-extrabold text-neutral-900 dark:text-white truncate">
                {blindName}
              </div>
              {round?.bossId && (
                <p className="text-xs text-red-600 dark:text-red-400 leading-snug mt-0.5">
                  {BOSS_CATALOG[round.bossId].description}
                </p>
              )}
            </div>
          </div>

          {round && (
            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Puntuación
                </span>
                <div className="font-mono-tabular text-right">
                  <span
                    key={round.currentScore}
                    className="inline-block text-xl font-extrabold text-neutral-900 dark:text-white animate-stat-pop"
                  >
                    {round.currentScore.toLocaleString('es-ES')}
                  </span>
                  <span className="text-xs text-neutral-500 dark:text-neutral-400">
                    {' '}
                    / {round.targetScore.toLocaleString('es-ES')}
                  </span>
                </div>
              </div>
              <div className="h-2.5 w-full rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    round.currentScore >= round.targetScore
                      ? 'bg-emerald-500'
                      : 'bg-neutral-900 dark:bg-white'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Live Fichas × Mult Calculator */}
        <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-neutral-500 dark:text-neutral-400">
              Calculadora de Baza
            </span>
            <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 truncate max-w-[165px]">
              {liveBazaLabel || 'Esperando jugada'}
            </span>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div
              key={`chips-${liveChips}`}
              className={`rounded-xl bg-blue-600/10 dark:bg-blue-500/15 border border-blue-600/30 p-2.5 text-center ${
                liveChips > 0 ? 'animate-stat-pop' : ''
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Fichas
              </div>
              <div className="font-mono-tabular text-2xl font-extrabold text-blue-700 dark:text-blue-300">
                {liveChips}
              </div>
            </div>

            <span className="text-lg font-extrabold text-neutral-400 dark:text-neutral-500">
              ×
            </span>

            <div
              key={`mult-${liveMult}`}
              className={`rounded-xl bg-red-600/10 dark:bg-red-500/15 border border-red-600/30 p-2.5 text-center ${
                liveMult > 1 ? 'animate-stat-pop' : ''
              }`}
            >
              <div className="text-[10px] font-bold uppercase tracking-wider text-red-700 dark:text-red-400">
                Mult
              </div>
              <div className="font-mono-tabular text-2xl font-extrabold text-red-700 dark:text-red-300">
                {liveMult}
              </div>
            </div>
          </div>
        </div>

        {/* Economy & Quick Stats */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              Doblones
            </div>
            <div
              className={`mt-1 font-mono-tabular text-xl font-extrabold ${
                run.doblones < 0
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {run.doblones}
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-neutral-500 dark:text-neutral-400">
              <Layers className="w-3.5 h-3.5" />
              Baraja
            </div>
            <div className="mt-1 font-mono-tabular text-xl font-extrabold text-neutral-900 dark:text-white">
              {run.playerDeck.length} cartas
            </div>
          </div>
        </div>

        {/* Navigation & Controls */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenBazas}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
          >
            <BookOpen className="w-4 h-4" />
            Tipos de Baza
          </button>
          <button
            type="button"
            onClick={onOpenDeck}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-3 py-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
          >
            <Layers className="w-4 h-4" />
            Ver Baraja
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Activar sonido' : 'Silenciar audio'}
            className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 px-2.5 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            {muted ? 'Silenciado' : 'Sonido'}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 px-2.5 py-2 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {darkMode ? 'Claro' : 'Oscuro'}
          </button>

          <button
            type="button"
            onClick={onToggleCrt}
            aria-pressed={crtEnabled}
            aria-label="Alternar filtro CRT"
            className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              crtEnabled
                ? 'border-neutral-900 dark:border-white bg-neutral-900 dark:bg-white text-white dark:text-neutral-950'
                : 'border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Monitor className="w-4 h-4" />
            CRT
          </button>
        </div>

        <div className="flex items-center gap-2">
          {canInstallPwa && (
            <button
              type="button"
              onClick={onInstallPwa}
              className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-neutral-900 dark:bg-white px-3 py-2 text-xs font-bold text-white dark:text-neutral-950 hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Instalar PWA
            </button>
          )}
          <button
            type="button"
            onClick={onReturnToMenu}
            className="flex-1 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-neutral-200 dark:border-neutral-700 px-3 py-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Barajas / Nueva
          </button>
        </div>
      </div>

      {/* Permanent Ko-fi Footer */}
      <footer className="mt-5 pt-4 border-t border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-2">
        <span className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
          Briscatro by XivIoT
        </span>
        <a
          href={KOFI_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800 px-3.5 py-2 text-xs font-bold text-neutral-900 dark:text-white hover:bg-neutral-100 dark:hover:bg-neutral-700 transition-colors whitespace-nowrap shrink-0"
        >
          <KofiCupSvg className="w-4 h-4" />
          Donación
        </a>
      </footer>
    </aside>
  );
};

export const MobileHeaderAndTabs: React.FC<SidebarHUDProps> = ({
  run,
  liveChips,
  liveMult,
  darkMode,
  muted,
  canInstallPwa,
  onToggleTheme,
  onToggleMute,
  onInstallPwa,
  mobileTab,
  onChangeMobileTab,
}) => {
  const round = run.round;

  return (
    <>
      {/* Mobile Compact Header */}
      <header className="lg:hidden sticky top-0 z-30 border-b border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <a
              href={SUITE_URL}
              aria-label="Volver a la Suite"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200 shrink-0"
            >
              <ArrowLeft className="w-5 h-5" />
            </a>
            <img
              src={withBasePath(LOGO_PATH)}
              alt="Briscatro by XivIoT"
              className="w-9 h-9 rounded-lg object-cover bg-black shrink-0"
            />
            <span className="text-sm font-extrabold text-neutral-900 dark:text-white truncate">
              Briscatro by XivIoT
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {canInstallPwa && (
              <button
                type="button"
                onClick={onInstallPwa}
                aria-label="Instalar PWA"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-950"
              >
                <Download className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Activar sonido' : 'Silenciar'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200"
            >
              {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Cambiar tema"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-200"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Score Summary Strip */}
        <div className="mt-2 flex items-center justify-between gap-2 text-xs sm:text-sm font-mono-tabular border-t border-neutral-100 dark:border-neutral-800 pt-2">
          <div className="truncate">
            {round ? (
              <span>
                <strong className="text-sm text-neutral-900 dark:text-white">
                  {round.currentScore.toLocaleString('es-ES')}
                </strong>
                <span className="text-neutral-500">
                  {' '}
                  / {round.targetScore.toLocaleString('es-ES')}
                </span>
              </span>
            ) : (
              <span className="font-sans font-bold text-neutral-700 dark:text-neutral-300">
                {run.shop ? 'La Taberna' : 'Ciegas'}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <span
              key={`m-chips-${liveChips}`}
              className={`rounded bg-blue-600/15 px-2 py-0.5 font-extrabold text-blue-700 dark:text-blue-300 ${
                liveChips > 0 ? 'animate-stat-pop' : ''
              }`}
            >
              {liveChips}
            </span>
            <span className="text-neutral-400 font-bold">×</span>
            <span
              key={`m-mult-${liveMult}`}
              className={`rounded bg-red-600/15 px-2 py-0.5 font-extrabold text-red-700 dark:text-red-300 ${
                liveMult > 1 ? 'animate-stat-pop' : ''
              }`}
            >
              {liveMult}
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="font-extrabold text-amber-600 dark:text-amber-400">
              {run.doblones}D
            </span>
            <span className="font-semibold text-neutral-500">
              Ap.{run.ante}/{run.endlessMode ? '∞' : '8'}
            </span>
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Navegación móvil"
        className="tab-bar-mobile lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md grid grid-cols-3 h-16"
      >
        <button
          type="button"
          onClick={() => onChangeMobileTab('mesa')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-xs font-bold transition-colors ${
            mobileTab === 'mesa'
              ? 'text-neutral-900 dark:text-white'
              : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          <Layers className="w-5 h-5 mb-0.5" />
          Mesa
        </button>
        <button
          type="button"
          onClick={() => onChangeMobileTab('parroquianos')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-xs font-bold transition-colors ${
            mobileTab === 'parroquianos'
              ? 'text-neutral-900 dark:text-white'
              : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          <Coins className="w-5 h-5 mb-0.5" />
          Parroquianos ({run.jokers.length})
        </button>
        <button
          type="button"
          onClick={() => onChangeMobileTab('bazas')}
          className={`flex flex-col items-center justify-center min-h-[44px] text-xs font-bold transition-colors ${
            mobileTab === 'bazas'
              ? 'text-neutral-900 dark:text-white'
              : 'text-neutral-500 dark:text-neutral-400'
          }`}
        >
          <BookOpen className="w-5 h-5 mb-0.5" />
          Bazas y Reglas
        </button>
      </nav>
    </>
  );
};
